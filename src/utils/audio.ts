export type MusicMood = 'off' | 'menu' | 'normal' | 'smash' | 'boss' | 'turbo';

class ArcadeAudioEngine {
  private ctx: AudioContext | null = null;
  private muted = false;
  private musicMuted = false;
  private mood: MusicMood = 'off';
  private musicTimer: number | null = null;
  private stepIdx = 0;
  private masterMusicGain: GainNode | null = null;

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.masterMusicGain && this.ctx) {
      this.masterMusicGain.gain.setTargetAtTime(
        this.muted || this.musicMuted ? 0 : 0.16,
        this.ctx.currentTime,
        0.04
      );
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMusicMuted(muted: boolean): void {
    this.musicMuted = muted;
    if (this.masterMusicGain && this.ctx) {
      this.masterMusicGain.gain.setTargetAtTime(
        this.muted || this.musicMuted ? 0 : 0.16,
        this.ctx.currentTime,
        0.04
      );
    }
    if (muted) {
      this.stopSequencer();
    } else if (this.mood !== 'off') {
      this.startSequencer();
    }
  }

  public isMusicMuted(): boolean {
    return this.musicMuted;
  }

  public unlock(): void {
    const ctx = this.ensureContext();
    if (ctx && ctx.state === 'suspended') {
      void ctx.resume();
    }
    if (!this.muted && !this.musicMuted && this.mood !== 'off' && this.musicTimer === null) {
      this.startSequencer();
    }
  }

  public setMusicMood(mood: MusicMood): void {
    if (this.mood === mood) return;
    this.mood = mood;
    if (mood === 'off' || this.muted || this.musicMuted) {
      this.stopSequencer();
      return;
    }
    if (this.ctx && this.ctx.state === 'running') {
      this.startSequencer();
    }
  }

  public vibrate(pattern: number | number[]): void {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      try {
        navigator.vibrate(pattern);
      } catch {
        // Ignore browsers blocking vibration
      }
    }
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;

    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterMusicGain = this.ctx.createGain();
      this.masterMusicGain.gain.value = this.muted || this.musicMuted ? 0 : 0.16;
      this.masterMusicGain.connect(this.ctx.destination);
    }
    return this.ctx;
  }

  private getContext(): AudioContext | null {
    if (this.muted) return null;
    const ctx = this.ensureContext();
    if (!ctx) return null;
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }
    return ctx;
  }

  private stopSequencer(): void {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  private startSequencer(): void {
    this.stopSequencer();
    if (this.mood === 'off' || this.muted || this.musicMuted) return;
    const stepMs =
      this.mood === 'boss'
        ? 100
        : this.mood === 'smash' || this.mood === 'turbo'
          ? 108
          : this.mood === 'menu'
            ? 175
            : 120;

    this.musicTimer = window.setInterval(() => {
      this.playMusicStep();
    }, stepMs);
  }

  private playMusicNote(freq: number, duration: number, type: OscillatorType, level: number): void {
    if (this.muted || this.musicMuted || !this.ctx || !this.masterMusicGain) return;
    if (this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(level, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(this.masterMusicGain);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  private playDrumKick(): void {
    if (this.muted || this.musicMuted || !this.ctx || !this.masterMusicGain) return;
    if (this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(135, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.09);
    gain.gain.setValueAtTime(0.32, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    osc.connect(gain);
    gain.connect(this.masterMusicGain);
    osc.start(now);
    osc.stop(now + 0.11);
  }

  private playHiHat(): void {
    if (this.muted || this.musicMuted || !this.ctx || !this.masterMusicGain) return;
    if (this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(4800, now);
    osc.frequency.exponentialRampToValueAtTime(2200, now + 0.025);
    gain.gain.setValueAtTime(0.05, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.03);
    osc.connect(gain);
    gain.connect(this.masterMusicGain);
    osc.start(now);
    osc.stop(now + 0.035);
  }

  private playMusicStep(): void {
    if (this.mood === 'off' || this.muted || this.musicMuted) return;
    if (!this.ctx || this.ctx.state !== 'running') return;

    const s = this.stepIdx % 16;
    this.stepIdx += 1;

    if (this.mood === 'menu') {
      const menuBass = [130.81, 0, 130.81, 0, 146.83, 0, 164.81, 0, 174.61, 0, 164.81, 0, 146.83, 0, 196.0, 0];
      const menuLead = [523.25, 0, 659.25, 0, 587.33, 0, 523.25, 0, 659.25, 0, 783.99, 0, 659.25, 0, 587.33, 0];
      if (menuBass[s] > 0) this.playMusicNote(menuBass[s], 0.16, 'triangle', 0.22);
      if (menuLead[s] > 0) this.playMusicNote(menuLead[s], 0.14, 'sine', 0.14);
      return;
    }

    if (this.mood === 'boss') {
      // Intense minor D-phrygian / tension synth + driving kick
      if (s % 4 === 0) this.playDrumKick();
      if (s % 2 === 1) this.playHiHat();
      const bossBass = [110, 110, 0, 110, 116.54, 110, 0, 130.81, 110, 110, 0, 146.83, 130.81, 116.54, 110, 98];
      const bossLead = [440, 0, 523.25, 0, 466.16, 0, 440, 0, 587.33, 0, 523.25, 0, 466.16, 440, 392, 0];
      this.playMusicNote(bossBass[s], 0.09, 'sawtooth', 0.22);
      if (bossLead[s] > 0) this.playMusicNote(bossLead[s], 0.085, 'square', 0.11);
      return;
    }

    if (this.mood === 'smash') {
      if (s % 4 === 0 || s === 10) this.playDrumKick();
      if (s % 2 === 1) this.playHiHat();
      const smashBass = [146.83, 146.83, 0, 146.83, 174.61, 0, 196.0, 0, 146.83, 146.83, 0, 220.0, 196.0, 0, 174.61, 0];
      const smashLead = [587.33, 0, 739.99, 0, 880.0, 0, 739.99, 0, 587.33, 0, 880.0, 0, 987.77, 0, 880.0, 0];
      if (smashBass[s] > 0) this.playMusicNote(smashBass[s], 0.095, 'sawtooth', 0.2);
      if (smashLead[s] > 0) this.playMusicNote(smashLead[s], 0.09, 'triangle', 0.16);
      return;
    }

    if (this.mood === 'turbo') {
      if (s % 4 === 0) this.playDrumKick();
      this.playHiHat();
      const turboBass = [164.81, 164.81, 196, 196, 220, 220, 246.94, 246.94, 261.63, 261.63, 246.94, 220, 196, 196, 164.81, 196];
      const turboLead = [659.25, 0, 783.99, 987.77, 1046.5, 0, 987.77, 783.99, 880, 0, 1046.5, 1174.66, 1318.51, 0, 1174.66, 987.77];
      this.playMusicNote(turboBass[s], 0.09, 'triangle', 0.22);
      if (turboLead[s] > 0) this.playMusicNote(turboLead[s], 0.09, 'sine', 0.17);
      return;
    }

    // Normal upbeat 125-132 BPM arcade runner groove
    if (s % 4 === 0) this.playDrumKick();
    if (s % 2 === 1) this.playHiHat();
    const bass = [130.81, 0, 130.81, 0, 164.81, 0, 196.0, 0, 146.83, 0, 146.83, 0, 196.0, 0, 164.81, 0];
    const arp = [523.25, 659.25, 783.99, 659.25, 587.33, 659.25, 783.99, 880.0, 523.25, 659.25, 783.99, 1046.5, 987.77, 783.99, 659.25, 587.33];
    if (bass[s] > 0) this.playMusicNote(bass[s], 0.11, 'triangle', 0.24);
    if (s % 2 === 0) this.playMusicNote(arp[s], 0.095, 'sine', 0.13);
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
    this.vibrate(10);
  }

  public playDoubleJump(): void {
    this.playTone(420, 860, 0.16, 'sine', 0.15);
    this.vibrate([10, 20, 12]);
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
    this.vibrate([15, 25, 20]);
  }

  public playShieldBreak(): void {
    this.playTone(480, 180, 0.18, 'sawtooth', 0.11, 0);
    this.playTone(620, 920, 0.15, 'triangle', 0.12, 0.08);
    this.vibrate(35);
  }

  public playLifeLost(): void {
    this.playTone(320, 140, 0.18, 'sawtooth', 0.13, 0);
    this.playTone(220, 110, 0.2, 'triangle', 0.12, 0.09);
    this.vibrate([40, 30, 40]);
  }

  public playHit(): void {
    this.playTone(190, 65, 0.28, 'sawtooth', 0.16, 0);
    this.playTone(140, 55, 0.32, 'triangle', 0.14, 0.04);
    this.vibrate([70, 40, 80]);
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
    this.vibrate([30, 30, 50]);
  }

  public playLaserLock(): void {
    this.playTone(860, 1240, 0.09, 'sine', 0.08, 0);
  }

  public playBoostPad(): void {
    this.playTone(360, 780, 0.12, 'triangle', 0.13, 0);
    this.playTone(620, 1280, 0.16, 'sine', 0.14, 0.06);
    this.vibrate(18);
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
    this.vibrate([25, 25, 35]);
  }

  public playSmashHit(combo = 1): void {
    const pitchLift = Math.min(combo, 12) * 28;
    this.playTone(180, 58, 0.2, 'sawtooth', 0.14, 0);
    this.playTone(420 + pitchLift, 780 + pitchLift, 0.12, 'triangle', 0.12, 0.02);
    this.vibrate(22);
  }
}

export const arcadeAudio = new ArcadeAudioEngine();
