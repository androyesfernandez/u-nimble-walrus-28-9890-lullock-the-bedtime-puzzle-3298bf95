// Lullock — audio: every sound is synthesised in the browser with
// WebAudio. A soft low hum that quiets as rings settle, a soft chime when
// one settles, a faint breath tone with the cue. No audio files, no network.
// Sound starts only after the player's first touch, as browsers require.

export class LullockAudio {
  constructor() {
    this.ctx = null;
    this.hum = null;
    this.humGain = null;
    this.master = null;
    this.started = false;
  }

  /** Build the audio graph on the player's first touch. Safe to call twice. */
  ensure() {
    if (this.started) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      this.ctx = new Ctx();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.5;
      this.master.connect(this.ctx.destination);
      // The hum: two low sines a fifth apart, barely there.
      this.humGain = this.ctx.createGain();
      this.humGain.gain.value = 0;
      this.humGain.connect(this.master);
      const low = this.ctx.createOscillator();
      low.type = 'sine';
      low.frequency.value = 110;
      low.connect(this.humGain);
      low.start();
      const fifth = this.ctx.createOscillator();
      fifth.type = 'sine';
      fifth.frequency.value = 164.81;
      const fifthGain = this.ctx.createGain();
      fifthGain.gain.value = 0.4;
      fifth.connect(fifthGain);
      fifthGain.connect(this.humGain);
      fifth.start();
      this.started = true;
      this.setHumLevel(1);
    } catch {
      // A silent game is still a complete game.
      this.started = false;
    }
  }

  /** Ease the hum toward its level for the rings settled so far. */
  setHumLevel(level) {
    if (!this.ctx || !this.humGain) return;
    const target = 0.05 * level;
    this.humGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.8);
  }

  /** The soft chime when a ring settles: two high notes, fading slowly. */
  playLockChime() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    [880, 1318.5].forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0, now + i * 0.12);
      gain.gain.linearRampToValueAtTime(0.09, now + i * 0.12 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.12 + 1.6);
      osc.connect(gain);
      gain.connect(this.master);
      osc.start(now + i * 0.12);
      osc.stop(now + i * 0.12 + 1.8);
    });
  }

  /** A faint breath tone that swells with the halo, in or out. */
  playBreathTone(rising) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(rising ? 392 : 523.25, now);
    osc.frequency.linearRampToValueAtTime(rising ? 523.25 : 392, now + 3);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.035, now + 1.2);
    gain.gain.linearRampToValueAtTime(0, now + 3.2);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(now);
    osc.stop(now + 3.4);
  }
}
