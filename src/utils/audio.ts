class ArcadeAudioEngine {
  private ctx: AudioContext | null = null;
  private muted = false;

  public setMuted(muted: boolean): void {
    this.muted = muted;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  private getContext(): AudioContext | null {
    if (this.muted) return null;
    if (typeof window === 'undefined') return null;

    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private playTone(
    freqStart: number,
    freqEnd: number,
    duration: number,
    type: OscillatorType = 'sine',
    gainLevel = 0.14,
    delay = 0
  ): void {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(gainLevel, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playJump(): void {
    this.playTone(260, 560, 0.14, 'triangle', 0.14);
  }

  public playDoubleJump(): void {
    this.playTone(420, 860, 0.16, 'sine', 0.15);
  }

  public playSlide(): void {
    this.playTone(240, 120, 0.11, 'sine', 0.09);
  }

  public playToken(combo = 1): void {
    const step = Math.min(combo, 10);
    const baseFreq = 540 + step * 38;
    this.playTone(baseFreq, baseFreq * 1.35, 0.09, 'sine', 0.11);
  }

  public playPowerUp(): void {
    this.playTone(440, 660, 0.1, 'triangle', 0.14, 0);
    this.playTone(587, 880, 0.12, 'triangle', 0.14, 0.07);
    this.playTone(784, 1175, 0.18, 'sine', 0.16, 0.14);
  }

  public playShieldBreak(): void {
    this.playTone(480, 180, 0.18, 'sawtooth', 0.11, 0);
    this.playTone(620, 920, 0.15, 'triangle', 0.12, 0.08);
  }

  public playLifeLost(): void {
    this.playTone(320, 140, 0.18, 'sawtooth', 0.13, 0);
    this.playTone(220, 110, 0.2, 'triangle', 0.12, 0.09);
  }

  public playHit(): void {
    this.playTone(190, 65, 0.28, 'sawtooth', 0.16, 0);
    this.playTone(140, 55, 0.32, 'triangle', 0.14, 0.04);
  }

  public playMilestone(): void {
    this.playTone(587.33, 783.99, 0.12, 'triangle', 0.13, 0);
    this.playTone(880, 1174.66, 0.16, 'sine', 0.14, 0.08);
  }

  public playNewRecord(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      this.playTone(freq, freq * 1.04, 0.18, 'triangle', 0.14, idx * 0.09);
    });
  }

  public playLaunch(): void {
    this.playTone(392, 587, 0.12, 'triangle', 0.12, 0);
    this.playTone(587, 880, 0.18, 'sine', 0.14, 0.08);
  }

  public playGameOver(): void {
    this.playTone(392, 330, 0.16, 'triangle', 0.13, 0);
    this.playTone(311, 261, 0.18, 'triangle', 0.12, 0.14);
    this.playTone(233, 174, 0.28, 'sine', 0.14, 0.28);
  }

  public playClick(): void {
    this.playTone(640, 480, 0.05, 'sine', 0.07);
  }

  public playChaseAlert(): void {
    this.playTone(480, 740, 0.14, 'sawtooth', 0.1, 0);
    this.playTone(740, 480, 0.14, 'sawtooth', 0.1, 0.14);
    this.playTone(520, 860, 0.18, 'triangle', 0.12, 0.28);
  }

  public playLaserLock(): void {
    this.playTone(860, 1240, 0.09, 'sine', 0.08, 0);
  }

  public playBoostPad(): void {
    this.playTone(360, 780, 0.12, 'triangle', 0.13, 0);
    this.playTone(620, 1280, 0.16, 'sine', 0.14, 0.06);
  }

  public playChaseEscaped(): void {
    this.playTone(587.33, 783.99, 0.12, 'triangle', 0.13, 0);
    this.playTone(783.99, 987.77, 0.13, 'triangle', 0.13, 0.09);
    this.playTone(1046.5, 1318.5, 0.22, 'sine', 0.15, 0.18);
  }

  public playSmashStart(): void {
    this.playTone(220, 440, 0.14, 'sawtooth', 0.11, 0);
    this.playTone(330, 660, 0.16, 'triangle', 0.13, 0.08);
    this.playTone(440, 880, 0.2, 'triangle', 0.14, 0.16);
  }

  public playSmashHit(combo = 1): void {
    const pitchLift = Math.min(combo, 12) * 28;
    this.playTone(180, 58, 0.2, 'sawtooth', 0.14, 0);
    this.playTone(420 + pitchLift, 780 + pitchLift, 0.12, 'triangle', 0.12, 0.02);
  }
}

export const arcadeAudio = new ArcadeAudioEngine();
