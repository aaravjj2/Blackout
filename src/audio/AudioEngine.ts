export class AudioEngine {
  private ctx: AudioContext | null = null;
  private playerOsc: OscillatorNode | null = null;
  private playerGain: GainNode | null = null;
  private playerFilter: BiquadFilterNode | null = null;
  private ambientDrone: OscillatorNode | null = null;
  private ambientGain: GainNode | null = null;
  private initialized = false;

  init(): void {
    if (this.initialized) return;
    try {
      this.ctx = new AudioContext();

      // Player tone oscillator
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

      // Ambient drone
      this.ambientDrone = this.ctx.createOscillator();
      this.ambientDrone.type = 'sine';
      this.ambientDrone.frequency.value = 30;

      this.ambientGain = this.ctx.createGain();
      this.ambientGain.gain.value = 0.02;

      this.ambientDrone.connect(this.ambientGain);
      this.ambientGain.connect(this.ctx.destination);
      this.ambientDrone.start();

      this.initialized = true;
    } catch {
      // Audio not available, continue silently
    }
  }

  updateBrightness(brightness: number): void {
    if (!this.ctx || !this.playerOsc || !this.playerGain) return;

    // Frequency: 180Hz (dim) to 840Hz (brilliant)
    const freq = 180 + brightness * 660;
    this.playerOsc.frequency.setTargetAtTime(freq, this.ctx.currentTime, 0.05);

    // Gain: silent at snuffed, louder at brilliant
    const gain = brightness < 0.05 ? 0 : 0.02 + brightness * 0.18;
    this.playerGain.gain.setTargetAtTime(gain, this.ctx.currentTime, 0.05);
  }

  playDeath(): void {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = 440;
    const gain = this.ctx.createGain();
    gain.gain.value = 0.15;
    gain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.1);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.5);
  }

  fadeToSilence(duration: number): void {
    if (!this.ctx || !this.playerGain || !this.ambientGain) return;
    this.playerGain.gain.setTargetAtTime(0, this.ctx.currentTime, duration / 3);
    this.ambientGain.gain.setTargetAtTime(0, this.ctx.currentTime, duration / 3);
  }

  resume(): void {
    if (this.ctx?.state === 'suspended') {
      this.ctx.resume();
    }
  }

  destroy(): void {
    this.playerOsc?.stop();
    this.ambientDrone?.stop();
    this.ctx?.close();
    this.initialized = false;
  }
}
