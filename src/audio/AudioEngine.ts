export class AudioEngine {
  private ctx: AudioContext | null = null;
  private playerOsc: OscillatorNode | null = null;
  private playerGain: GainNode | null = null;
  private playerFilter: BiquadFilterNode | null = null;
  private ambientDrone: OscillatorNode | null = null;
  private ambientGain: GainNode | null = null;
  private initialized = false;

  // Moth proximity tracking
  private mothOsc: OscillatorNode | null = null;
  private mothGain: GainNode | null = null;
  private lastMothFlutter = 0;

  // Watcher tracking
  private watcherThudTimer = 0;
  private lastWatcherState = '';

  init(): void {
    if (this.initialized) return;
    try {
      this.ctx = new AudioContext();

      // Player tone — the core audio-visual link
      this.playerOsc = this.ctx.createOscillator();
      this.playerOsc.type = 'sine';
      this.playerOsc.frequency.value = 320;

      this.playerGain = this.ctx.createGain();
      this.playerGain.gain.value = 0;

      this.playerFilter = this.ctx.createBiquadFilter();
      this.playerFilter.type = 'lowpass';
      this.playerFilter.frequency.value = 900;

      this.playerOsc.connect(this.playerFilter);
      this.playerFilter.connect(this.playerGain);
      this.playerGain.connect(this.ctx.destination);
      this.playerOsc.start();

      // Ambient drone — the silence of the world
      this.ambientDrone = this.ctx.createOscillator();
      this.ambientDrone.type = 'sine';
      this.ambientDrone.frequency.value = 30;

      this.ambientGain = this.ctx.createGain();
      this.ambientGain.gain.value = 0.04; // Increased from 0.02

      this.ambientDrone.connect(this.ambientGain);
      this.ambientGain.connect(this.ctx.destination);
      this.ambientDrone.start();

      // Moth flutter oscillator (persistent, volume-modulated)
      this.mothOsc = this.ctx.createOscillator();
      this.mothOsc.type = 'sawtooth';
      this.mothOsc.frequency.value = 60;

      this.mothGain = this.ctx.createGain();
      this.mothGain.gain.value = 0;

      const mothFilter = this.ctx.createBiquadFilter();
      mothFilter.type = 'bandpass';
      mothFilter.frequency.value = 60;
      mothFilter.Q.value = 5;

      this.mothOsc.connect(mothFilter);
      mothFilter.connect(this.mothGain);
      this.mothGain.connect(this.ctx.destination);
      this.mothOsc.start();

      this.initialized = true;
    } catch {
      // Audio not available
    }
  }

  updateBrightness(brightness: number): void {
    if (!this.ctx || !this.playerOsc || !this.playerGain || !this.playerFilter) return;

    // Frequency ramps with brightness: 120Hz → 1200Hz (wider range for more drama)
    const freq = 120 + brightness * 1080;
    this.playerOsc.frequency.setTargetAtTime(freq, this.ctx.currentTime, 0.05);

    // Filter opens wider at high brightness (more harmonics come through)
    const filterFreq = 400 + brightness * 3000;
    this.playerFilter.frequency.setTargetAtTime(filterFreq, this.ctx.currentTime, 0.1);

    // Gain: silent when snuffed, clearly audible at brilliant
    const gain = brightness < 0.05 ? 0 : 0.03 + brightness * 0.25;
    this.playerGain.gain.setTargetAtTime(gain, this.ctx.currentTime, 0.05);
  }

  updateMothProximity(nearestMothDist: number, mothCount: number): void {
    if (!this.ctx || !this.mothGain) return;

    // Flutter gets louder as moths get closer
    const range = 200;
    if (nearestMothDist < range && mothCount > 0) {
      const proximity = 1 - nearestMothDist / range;
      // More moths = louder harmonic build
      const countFactor = Math.min(1, mothCount / 3);
      const vol = proximity * countFactor * 0.08;
      this.mothGain.gain.setTargetAtTime(vol, this.ctx.currentTime, 0.1);
      // Vary frequency slightly for flutter effect
      const baseFreq = 40 + proximity * 40;
      this.mothOsc?.frequency.setTargetAtTime(baseFreq, this.ctx.currentTime, 0.1);
    } else {
      this.mothGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.3);
    }
  }

  updateWatcher(watcherState: string, dt: number, playerDist: number = 500): void {
    if (!this.ctx) return;

    if (watcherState === 'pursuing') {
      this.watcherThudTimer += dt;
      // Thud speed scales with distance — closer = faster heartbeat
      const thudInterval = 0.4 + Math.min(1, playerDist / 500) * 1.0;
      if (this.watcherThudTimer >= thudInterval) {
        this.watcherThudTimer = 0;
        this.playWatcherThud();
      }
      // Screech on first aggro
      if (this.lastWatcherState !== 'pursuing') {
        this.playWatcherScreech();
      }
    } else {
      this.watcherThudTimer = 0;
    }

    this.lastWatcherState = watcherState;
  }

  playDeath(): void {
    if (!this.ctx) return;
    // Deeper, more impactful death sound
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = 220;
    osc.frequency.setTargetAtTime(80, this.ctx.currentTime, 0.2);

    const gain = this.ctx.createGain();
    gain.gain.value = 0.2;
    gain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.15);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.4);

    // Second layer: high whisper
    const osc2 = this.ctx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.value = 800;
    osc2.frequency.setTargetAtTime(200, this.ctx.currentTime, 0.3);

    const gain2 = this.ctx.createGain();
    gain2.gain.value = 0.06;
    gain2.gain.setTargetAtTime(0, this.ctx.currentTime, 0.2);

    osc2.connect(gain2);
    gain2.connect(this.ctx.destination);
    osc2.start();
    osc2.stop(this.ctx.currentTime + 0.5);
  }

  playMirrorReflect(): void {
    if (!this.ctx) return;
    // Prismatic chord: C5 + E5, triangle wave
    const t = this.ctx.currentTime;
    [523, 659].forEach(freq => {
      const osc = this.ctx!.createOscillator();
      osc.type = 'triangle';
      osc.frequency.value = freq;
      const gain = this.ctx!.createGain();
      gain.gain.value = 0.08;
      gain.gain.setTargetAtTime(0, t, 0.05);
      osc.connect(gain);
      gain.connect(this.ctx!.destination);
      osc.start(t);
      osc.stop(t + 0.15);
    });
  }

  playSensorTrigger(): void {
    if (!this.ctx) return;
    // Ascending two-note pulse: G4 → C5
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = 392; // G4
    osc.frequency.setValueAtTime(523, t + 0.08); // C5
    const gain = this.ctx.createGain();
    gain.gain.value = 0.1;
    gain.gain.setTargetAtTime(0, t + 0.08, 0.04);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + 0.16);
  }

  playVoidContact(): void {
    if (!this.ctx) return;
    // Low "breath" — 40Hz with slow attack/release
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = 40;
    const gain = this.ctx.createGain();
    gain.gain.value = 0;
    gain.gain.linearRampToValueAtTime(0.1, this.ctx.currentTime + 0.5);
    gain.gain.linearRampToValueAtTime(0, this.ctx.currentTime + 1.5);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + 2);
  }

  playWatcherThud(): void {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = 55;
    const gain = this.ctx.createGain();
    gain.gain.value = 0.12;
    gain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.05);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.2);
  }

  playWatcherScreech(): void {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.value = 1200;
    const gain = this.ctx.createGain();
    gain.gain.value = 0.1;
    gain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.1);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.3);
  }

  playLevelComplete(): void {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    // Ascending tone
    [392, 523, 659].forEach((freq, i) => {
      const osc = this.ctx!.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const gain = this.ctx!.createGain();
      gain.gain.value = 0;
      gain.gain.linearRampToValueAtTime(0.08, t + i * 0.12 + 0.02);
      gain.gain.linearRampToValueAtTime(0, t + i * 0.12 + 0.15);
      osc.connect(gain);
      gain.connect(this.ctx!.destination);
      osc.start(t + i * 0.12);
      osc.stop(t + i * 0.12 + 0.2);
    });
  }

  fadeToSilence(duration: number): void {
    if (!this.ctx || !this.playerGain || !this.ambientGain) return;
    this.playerGain.gain.setTargetAtTime(0, this.ctx.currentTime, duration / 3);
    this.ambientGain.gain.setTargetAtTime(0, this.ctx.currentTime, duration / 3);
    this.mothGain?.gain.setTargetAtTime(0, this.ctx.currentTime, duration / 3);
  }

  resume(): void {
    if (this.ctx?.state === 'suspended') {
      this.ctx.resume();
    }
  }

  destroy(): void {
    this.playerOsc?.stop();
    this.ambientDrone?.stop();
    this.mothOsc?.stop();
    this.ctx?.close();
    this.initialized = false;
  }
}
