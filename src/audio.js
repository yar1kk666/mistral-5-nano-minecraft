export class GameAudio {
  constructor() {
    this.context = null;
  }

  ensure() {
    if (!this.context) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (AudioContext) this.context = new AudioContext();
    }
    if (this.context?.state === 'suspended') this.context.resume();
  }

  tone(frequency, duration, type = 'square', volume = 0.035, endFrequency = frequency) {
    if (!this.context) return;
    const now = this.context.currentTime;
    const oscillator = this.context.createOscillator();
    const gain = this.context.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, now);
    oscillator.frequency.exponentialRampToValueAtTime(Math.max(1, endFrequency), now + duration);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    oscillator.connect(gain);
    gain.connect(this.context.destination);
    oscillator.start(now);
    oscillator.stop(now + duration);
  }

  breakBlock() {
    this.tone(150, 0.12, 'sawtooth', 0.045, 55);
  }

  placeBlock() {
    this.tone(240, 0.08, 'square', 0.025, 180);
  }

  selectBlock() {
    this.tone(520, 0.04, 'sine', 0.018, 620);
  }
}
