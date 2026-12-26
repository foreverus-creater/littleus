/**
 * Synthesizes a soft, warm ambient romantic piano/harp lullaby using Web Audio API.
 * Never autoplays — only starts when explicitly triggered by user click.
 */
class RomanticMusicEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private timer: number | null = null;
  private playing = false;
  private step = 0;

  // Gentle Fmaj7 - Dm7 - Bbmaj7 - Csus4 arpeggiated notes (Hz)
  private readonly sequence: number[][] = [
    [174.61, 261.63, 329.63, 440.0], // Fmaj7
    [220.0, 261.63, 329.63, 523.25], // Fmaj7 upper
    [146.83, 220.0, 261.63, 349.23], // Dm7
    [174.61, 220.0, 329.63, 440.0],  // Dm9
    [116.54, 174.61, 220.0, 293.66], // Bbmaj7
    [174.61, 220.0, 293.66, 392.0],  // Bbmaj9
    [130.81, 196.0, 261.63, 349.23], // Csus4
    [130.81, 196.0, 246.94, 329.63], // Cmaj7 resolve
  ];

  private ensureContext() {
    if (this.ctx) return;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    this.ctx = new AudioCtx();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = 0.0001;

    // Gentle low-pass filter for warm intimate tone
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 1250;
    filter.Q.value = 0.7;

    this.masterGain.connect(filter);
    filter.connect(this.ctx.destination);
  }

  private playNote(freq: number, startTime: number, duration: number, peakGain: number) {
    if (!this.ctx || !this.masterGain) return;
    const osc = this.ctx.createOscillator();
    const oscOver = this.ctx.createOscillator();
    const noteGain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, startTime);

    oscOver.type = 'triangle';
    oscOver.frequency.setValueAtTime(freq * 2, startTime);

    const overGain = this.ctx.createGain();
    overGain.gain.value = 0.14;

    noteGain.gain.setValueAtTime(0.0001, startTime);
    noteGain.gain.exponentialRampToValueAtTime(peakGain, startTime + 0.18);
    noteGain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(noteGain);
    oscOver.connect(overGain);
    overGain.connect(noteGain);
    noteGain.connect(this.masterGain);

    osc.start(startTime);
    oscOver.start(startTime);
    osc.stop(startTime + duration + 0.1);
    oscOver.stop(startTime + duration + 0.1);
  }

  private scheduleBar() {
    if (!this.playing || !this.ctx) return;
    const chord = this.sequence[this.step % this.sequence.length];
    const now = this.ctx.currentTime + 0.05;

    chord.forEach((freq, idx) => {
      const offset = idx * 0.62;
      this.playNote(freq, now + offset, 3.8, idx === 0 ? 0.16 : 0.09);
    });

    this.step += 1;
    this.timer = window.setTimeout(() => this.scheduleBar(), 3100);
  }

  public async start(): Promise<void> {
    this.ensureContext();
    if (!this.ctx || !this.masterGain) return;
    if (this.ctx.state === 'suspended') {
      await this.ctx.resume();
    }
    this.playing = true;
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
    this.masterGain.gain.exponentialRampToValueAtTime(0.28, now + 1.2);
    this.scheduleBar();
  }

  public stop(): void {
    this.playing = false;
    if (this.timer !== null) {
      window.clearTimeout(this.timer);
      this.timer = null;
    }
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
      this.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.6);
    }
  }

  public isPlaying(): boolean {
    return this.playing;
  }
}

export const romanticMusic = new RomanticMusicEngine();
