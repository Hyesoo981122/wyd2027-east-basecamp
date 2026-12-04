'use client';

/**
 * Web Audio API 기반 따뜻한 앰비언트 차임 사운드 엔진
 * 외부 음원 파일 없이 브라우저 내장 신디사이저로 평화로운 공간 배경음과
 * 촛불 점등/상호작용 효과음을 생성합니다.
 */
export type AmbientTrackId = 'peace-chime' | 'welcome-pad';

class AmbientAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private intervalId: ReturnType<typeof setInterval> | null = null;
  private isPlaying = false;
  private track: AmbientTrackId = 'peace-chime';
  private volume = 0.22;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.volume;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playChimeNote(freq: number, duration = 3.2, peakGain = 0.14) {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const overtone = ctx.createOscillator();
    const noteGain = ctx.createGain();

    osc.type = this.track === 'peace-chime' ? 'sine' : 'triangle';
    osc.frequency.setValueAtTime(freq, now);

    overtone.type = 'sine';
    overtone.frequency.setValueAtTime(freq * 2, now);

    const overtoneGain = ctx.createGain();
    overtoneGain.gain.value = 0.16;

    noteGain.gain.setValueAtTime(0.0001, now);
    noteGain.gain.exponentialRampToValueAtTime(peakGain, now + 0.08);
    noteGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(noteGain);
    overtone.connect(overtoneGain);
    overtoneGain.connect(noteGain);
    noteGain.connect(this.masterGain);

    osc.start(now);
    overtone.start(now);
    osc.stop(now + duration + 0.05);
    overtone.stop(now + duration + 0.05);
  }

  public start(track?: AmbientTrackId) {
    if (track) this.track = track;
    const ctx = this.ensureContext();
    if (!ctx) return;

    this.stopLoopOnly();
    this.isPlaying = true;

    // 따뜻한 펜타토닉/메이저9 코드 음계 (C4 ~ E5)
    const peaceScale = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25];
    const padChords = [
      [261.63, 329.63, 392.0], // C
      [220.0, 261.63, 329.63], // Am
      [174.61, 220.0, 261.63], // F
      [196.0, 246.94, 293.66], // G
    ];
    let step = 0;

    const trigger = () => {
      if (!this.isPlaying) return;
      if (this.track === 'peace-chime') {
        const note = peaceScale[Math.floor(Math.random() * peaceScale.length)];
        this.playChimeNote(note, 3.6, 0.15);
        if (step % 3 === 0) {
          const harmony = peaceScale[step % 4];
          setTimeout(() => {
            if (this.isPlaying) this.playChimeNote(harmony, 4.2, 0.09);
          }, 420);
        }
      } else {
        const chord = padChords[step % padChords.length];
        chord.forEach((freq, idx) => {
          setTimeout(() => {
            if (this.isPlaying) this.playChimeNote(freq, 4.5, 0.08);
          }, idx * 180);
        });
      }
      step += 1;
    };

    trigger();
    this.intervalId = setInterval(trigger, this.track === 'peace-chime' ? 2300 : 3800);
  }

  private stopLoopOnly() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }

  public stop() {
    this.isPlaying = false;
    this.stopLoopOnly();
  }

  public toggle(track?: AmbientTrackId): boolean {
    if (this.isPlaying) {
      this.stop();
      return false;
    }
    this.start(track);
    return true;
  }

  public setTrack(track: AmbientTrackId) {
    this.track = track;
    if (this.isPlaying) {
      this.start(track);
    }
  }

  public getTrack(): AmbientTrackId {
    return this.track;
  }

  public setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(0.6, vol));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.08);
    }
  }

  /** 묵주기도 촛불 점등 시 맑은 종소리 피드백 */
  public playCandleSparkle() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.playChimeNote(523.25, 1.4, 0.16);
    setTimeout(() => this.playChimeNote(659.25, 1.6, 0.14), 120);
    setTimeout(() => this.playChimeNote(783.99, 2.0, 0.12), 240);
  }
}

export const ambientAudio = new AmbientAudioEngine();
