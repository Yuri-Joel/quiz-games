"use client";

export type MusicTrack = "lobby" | "cards" | "alert" | "victory";
export type SoundEffect = "correct" | "wrong" | "attack" | "emoji" | "alert";

const STORAGE_KEY = "kamba_muted";

const TRACK_NOTES: Record<MusicTrack, { tempoMs: number; notes: number[]; bass: number[] }> = {
  lobby: {
    tempoMs: 260,
    notes: [261.63, 329.63, 392.0, 523.25, 392.0, 329.63, 293.66, 392.0],
    bass: [130.81, 130.81, 196.0, 196.0, 164.81, 164.81, 146.83, 196.0],
  },
  cards: {
    tempoMs: 200,
    notes: [293.66, 349.23, 440.0, 523.25, 440.0, 392.0, 349.23, 329.63],
    bass: [146.83, 146.83, 220.0, 220.0, 196.0, 196.0, 174.61, 164.81],
  },
  alert: {
    tempoMs: 135,
    notes: [440.0, 587.33, 440.0, 659.25, 440.0, 587.33],
    bass: [220.0, 220.0, 293.66, 220.0, 329.63, 220.0],
  },
  victory: {
    tempoMs: 185,
    notes: [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5],
    bass: [261.63, 329.63, 392.0, 523.25, 392.0, 523.25],
  },
};

class GameSound {
  private ctx: AudioContext | null = null;
  private loopTimer: ReturnType<typeof setInterval> | null = null;
  private currentTrack: MusicTrack | null = null;
  private step = 0;
  private muted = false;

  constructor() {
    if (typeof window !== "undefined") {
      this.muted = localStorage.getItem(STORAGE_KEY) === "1";
      const onGesture = () => {
        this.unlock();
        if (!this.muted && this.currentTrack && !this.loopTimer) {
          this.startLoop(this.currentTrack);
        }
      };
      window.addEventListener("pointerdown", onGesture, { passive: true });
      window.addEventListener("keydown", onGesture, { passive: true });
    }
  }

  unlock(): void {
    const ctx = this.ensureContext();
    if (ctx && ctx.state === "suspended") {
      void ctx.resume().catch(() => {});
    }
  }

  isMuted(): boolean {
    return this.muted;
  }

  setMuted(next: boolean): boolean {
    this.muted = next;
    if (typeof window !== "undefined") {
      localStorage.setItem(STORAGE_KEY, next ? "1" : "0");
    }
    if (next) {
      this.stopTimerOnly();
    } else {
      this.unlock();
      if (this.currentTrack) this.startLoop(this.currentTrack);
      this.playSfx("emoji");
    }
    return this.muted;
  }

  toggleMute(): boolean {
    return this.setMuted(!this.muted);
  }

  playMusic(track: MusicTrack): void {
    if (this.currentTrack === track && this.loopTimer) return;
    this.currentTrack = track;
    if (this.muted) return;
    this.unlock();
    this.startLoop(track);
  }

  stopMusic(): void {
    this.currentTrack = null;
    this.stopTimerOnly();
  }

  playSfx(sfx: SoundEffect): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (ctx.state === "suspended") {
      void ctx.resume().catch(() => {});
    }

    if (sfx === "correct") {
      this.tone(ctx, 523.25, 0.1, "triangle", 0.22, 0);
      this.tone(ctx, 659.25, 0.11, "triangle", 0.22, 0.08);
      this.tone(ctx, 783.99, 0.18, "triangle", 0.24, 0.16);
    } else if (sfx === "wrong") {
      this.tone(ctx, 220, 0.14, "sawtooth", 0.2, 0);
      this.tone(ctx, 164.81, 0.24, "sawtooth", 0.2, 0.12);
    } else if (sfx === "attack") {
      this.tone(ctx, 720, 0.07, "square", 0.16, 0);
      this.tone(ctx, 360, 0.12, "square", 0.16, 0.06);
    } else if (sfx === "emoji") {
      this.tone(ctx, 587.33, 0.07, "sine", 0.18, 0);
      this.tone(ctx, 880, 0.09, "sine", 0.18, 0.06);
    } else if (sfx === "alert") {
      this.tone(ctx, 660, 0.1, "square", 0.16, 0);
    }
  }

  private startLoop(track: MusicTrack): void {
    this.stopTimerOnly();
    const config = TRACK_NOTES[track];
    this.step = 0;
    this.loopTimer = setInterval(() => {
      if (this.muted) return;
      const ctx = this.ensureContext();
      if (!ctx) return;
      if (ctx.state === "suspended") {
        void ctx.resume().catch(() => {});
        return;
      }
      const idx = this.step % config.notes.length;
      const freq = config.notes[idx]!;
      const bassFreq = config.bass[idx % config.bass.length]!;
      this.step += 1;
      this.tone(ctx, freq, (config.tempoMs / 1000) * 0.72, "triangle", 0.11, 0);
      this.tone(ctx, bassFreq, (config.tempoMs / 1000) * 0.65, "sine", 0.08, 0);
    }, config.tempoMs);
  }

  private stopTimerOnly(): void {
    if (this.loopTimer) {
      clearInterval(this.loopTimer);
      this.loopTimer = null;
    }
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    const AudioCtx =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    return this.ctx;
  }

  private tone(
    ctx: AudioContext,
    freq: number,
    duration: number,
    type: OscillatorType,
    volume: number,
    delay: number,
  ): void {
    const start = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + duration);
  }
}

export const gameSound = new GameSound();
