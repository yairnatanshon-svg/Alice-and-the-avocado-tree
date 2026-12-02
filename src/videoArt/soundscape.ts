/**
 * Naturalistic binaural-inspired documentary field recording soundscape for the
 * realistic one-shot avocado orchard film.
 *
 * Strictly grounded, non-musical field ambience:
 *  - Damp overcast wind moving through dense avocado canopy
 *  - Soft occasional water droplets falling from wet leaves onto leaf litter
 *  - Muffled footsteps on wet fallen leaves synced to handheld walking beats
 *  - Barely audible dry mechanical tick of the muddy pocket watch near the roots
 *  - Subtle psychological acoustic narrowing (ear-pressure dampening) after the bite
 *
 * Silently unlocks on the viewer's first click/tap with zero on-screen UI.
 */
export class DocumentarySoundscape {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private canopyFilter: BiquadFilterNode | null = null;
  private canopyGain: GainNode | null = null;
  private airFilter: BiquadFilterNode | null = null;
  private airGain: GainNode | null = null;
  private subStillnessGain: GainNode | null = null;
  private subOsc: OscillatorNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  private stepTimer = 0;
  private dripTimer = 1.8;
  private tickTimer = 0;
  private active = false;
  private disposed = false;

  public get isActive(): boolean {
    return this.active;
  }

  public unlock(): boolean {
    if (this.active || this.disposed) return false;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return false;

    try {
      const ctx = new AudioCtx();
      this.ctx = ctx;

      const master = ctx.createGain();
      master.gain.setValueAtTime(0.0001, ctx.currentTime);
      master.gain.exponentialRampToValueAtTime(0.28, ctx.currentTime + 2.2);
      master.connect(ctx.destination);
      this.masterGain = master;

      // Generate organic natural noise buffer (warm brown/pink field air)
      const bufferLen = ctx.sampleRate * 5;
      const noiseBuf = ctx.createBuffer(1, bufferLen, ctx.sampleRate);
      const data = noiseBuf.getChannelData(0);
      let b0 = 0;
      let b1 = 0;
      let b2 = 0;
      let b3 = 0;
      for (let i = 0; i < bufferLen; i++) {
        const w = Math.random() * 2 - 1;
        b0 = 0.997 * b0 + w * 0.025;
        b1 = 0.985 * b1 + w * 0.032;
        b2 = 0.945 * b2 + w * 0.045;
        b3 = 0.85 * b3 + w * 0.06;
        data[i] = (b0 + b1 + b2 * 0.7 + b3 * 0.25) * 0.34;
      }
      this.noiseBuffer = noiseBuf;

      // 1. Low outdoor overcast orchard room-tone & distant air
      const airSrc = ctx.createBufferSource();
      airSrc.buffer = noiseBuf;
      airSrc.loop = true;

      const airFilter = ctx.createBiquadFilter();
      airFilter.type = 'lowpass';
      airFilter.frequency.value = 340;
      airFilter.Q.value = 0.5;

      const airGain = ctx.createGain();
      airGain.gain.value = 0.32;

      airSrc.connect(airFilter);
      airFilter.connect(airGain);
      airGain.connect(master);
      airSrc.start();

      this.airFilter = airFilter;
      this.airGain = airGain;

      // 2. Soft canopy leaf rustle (band-passed damp foliage breeze)
      const canopySrc = ctx.createBufferSource();
      canopySrc.buffer = noiseBuf;
      canopySrc.loop = true;
      canopySrc.playbackRate.value = 1.18;

      const canopyFilter = ctx.createBiquadFilter();
      canopyFilter.type = 'bandpass';
      canopyFilter.frequency.value = 1150;
      canopyFilter.Q.value = 0.7;

      const canopyGain = ctx.createGain();
      canopyGain.gain.value = 0.095;

      canopySrc.connect(canopyFilter);
      canopyFilter.connect(canopyGain);
      canopyGain.connect(master);
      canopySrc.start();

      this.canopyFilter = canopyFilter;
      this.canopyGain = canopyGain;

      // 3. Almost imperceptible sub-bass ear-pressure stillness (only rises slightly in Beats 4 & 5)
      const subOsc = ctx.createOscillator();
      subOsc.type = 'sine';
      subOsc.frequency.value = 46; // Deep quiet physical pressure tone, non-musical

      const subGain = ctx.createGain();
      subGain.gain.value = 0.0001;

      subOsc.connect(subGain);
      subGain.connect(master);
      subOsc.start();

      this.subOsc = subOsc;
      this.subStillnessGain = subGain;

      this.active = true;
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Updates natural field ambience based on the continuous one-shot beat:
   *  0: Walking through overcast orchard (footsteps, crisp foliage air)
   *  1: Low pause on feral white rabbit & muddy watch (stillness, faint dry watch tick)
   *  2: Kneeling by gnarled avocado root burrow (soft leaf rustle, wet earth)
   *  3: Close-up taking hesitant bite of wild mushroom (intimate quiet, soft drip)
   *  4: Low forced-perspective under towering trees (slight acoustic ear-pressure narrowing)
   *  5: Twilight close-up portrait (hushed dusk stillness, distant faint watch tick)
   */
  public update(
    beatIndex: number,
    dt: number,
    isWalking: boolean,
    isOccluded: boolean,
    timeSec: number,
  ) {
    if (!this.active || !this.ctx || !this.airFilter || !this.canopyFilter) {
      return;
    }

    const now = this.ctx.currentTime;
    const gust = 0.72 + Math.sin(timeSec * 0.27) * 0.28;

    // Subtle ear-pressure dampening after biting the mushroom (Beats 4 & 5)
    const perceptionMuffle = beatIndex >= 4 ? 0.56 : 1.0;
    const occlusionMuffle = isOccluded ? 0.62 : 1.0;

    const targetAirCutoff = 360 * perceptionMuffle * occlusionMuffle;
    const targetCanopyCutoff = (1250 + gust * 420) * perceptionMuffle;
    const targetCanopyVol =
      (beatIndex >= 4 ? 0.045 : 0.095) * gust * occlusionMuffle;

    this.airFilter.frequency.setTargetAtTime(targetAirCutoff, now, 0.45);
    this.canopyFilter.frequency.setTargetAtTime(targetCanopyCutoff, now, 0.6);
    this.canopyGain?.gain.setTargetAtTime(targetCanopyVol, now, 0.5);

    if (this.subStillnessGain) {
      const targetSub = beatIndex >= 4 ? 0.048 : 0.002;
      this.subStillnessGain.gain.setTargetAtTime(targetSub, now, 1.4);
    }

    // Soft footsteps on damp fallen avocado leaves when tracking on foot
    if (isWalking && !isOccluded) {
      this.stepTimer += dt;
      if (this.stepTimer >= 1.12) {
        this.stepTimer = 0;
        this.playLeafFootstep(beatIndex === 0 ? 0.075 : 0.048);
      }
    } else {
      this.stepTimer = Math.min(this.stepTimer, 0.65);
    }

    // Occasional wet condensation droplet falling off an avocado leaf
    this.dripTimer -= dt;
    if (this.dripTimer <= 0) {
      this.dripTimer = 2.6 + Math.random() * 4.2;
      this.playWaterDrip(beatIndex >= 4 ? 0.022 : 0.036);
    }

    // Barely perceptible dry mechanical tick of the muddy pocket watch on wet leaves
    // Only audible in Beat 1 (close to the watch on the ground) and faint echo in Beat 5
    const tickInterval = beatIndex === 1 ? 0.52 : beatIndex === 5 ? 0.95 : 0;
    if (tickInterval > 0) {
      this.tickTimer += dt;
      if (this.tickTimer >= tickInterval) {
        this.tickTimer = 0;
        this.playMuddyWatchTick(beatIndex === 1 ? 0.024 : 0.011);
      }
    }
  }

  /** Soft brush of foliage passing right past the camera mic during a trunk/branch wipe */
  public triggerFoliageBrush() {
    if (!this.active || !this.ctx || !this.masterGain || !this.noiseBuffer) {
      return;
    }
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    src.playbackRate.value = 1.45;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(920, now);
    filter.frequency.exponentialRampToValueAtTime(520, now + 0.55);
    filter.Q.value = 1.1;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.085, now + 0.16);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.62);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    src.start(now, Math.random() * 2.5, 0.68);
  }

  private playLeafFootstep(volume: number) {
    if (!this.ctx || !this.masterGain || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    src.playbackRate.value = 1.6 + Math.random() * 0.4;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(640 + Math.random() * 220, now);
    filter.Q.value = 0.9;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.035);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    src.start(now, Math.random() * 3.0, 0.28);
  }

  private playWaterDrip(volume: number) {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    const baseFreq = 980 + Math.random() * 520;
    osc.type = 'sine';
    osc.frequency.setValueAtTime(baseFreq * 0.68, now);
    osc.frequency.exponentialRampToValueAtTime(baseFreq, now + 0.042);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.075);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.085);
  }

  private playMuddyWatchTick(volume: number) {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1950 + Math.random() * 90, now);
    osc.frequency.exponentialRampToValueAtTime(520, now + 0.018);

    filter.type = 'bandpass';
    filter.frequency.value = 1650;
    filter.Q.value = 3.2;

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.0025);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.032);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.038);
  }

  public dispose() {
    this.disposed = true;
    this.active = false;
    try {
      this.subOsc?.stop();
      this.ctx?.close();
    } catch {
      // Ignore cleanup errors
    }
    this.ctx = null;
  }
}
