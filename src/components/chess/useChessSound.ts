import { useEffect, useRef } from "react";
import type { Game } from "./game";

// A short wooden knock: two damped resonances with a little filtered impact noise.
function knock(ctx: AudioContext, pitch: number, delay: number, gain: number) {
  const now = ctx.currentTime + delay;
  const envelope = ctx.createGain();
  envelope.gain.setValueAtTime(0, now);
  envelope.gain.linearRampToValueAtTime(gain, now + 0.002);
  envelope.gain.exponentialRampToValueAtTime(0.0001, now + 0.095);
  envelope.connect(ctx.destination);
  for (const frequency of [pitch, pitch * 1.67]) {
    const oscillator = ctx.createOscillator();
    oscillator.frequency.setValueAtTime(frequency, now);
    oscillator.frequency.exponentialRampToValueAtTime(frequency * 0.78, now + 0.065);
    oscillator.connect(envelope);
    oscillator.start(now);
    oscillator.stop(now + 0.1);
  }
  const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * 0.027), ctx.sampleRate);
  const samples = buffer.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
  const noise = ctx.createBufferSource();
  const filter = ctx.createBiquadFilter();
  filter.frequency.value = pitch * 4;
  noise.buffer = buffer;
  noise.connect(filter).connect(envelope);
  noise.start(now);
}

export function useChessSound(enabled: boolean) {
  const audio = useRef<AudioContext | null>(null);
  useEffect(() => {
    if (!enabled || typeof AudioContext === "undefined") return;
    const unlock = () => {
      try {
        const context = audio.current ??= new AudioContext();
        if (context.state !== "running") void context.resume().catch(() => {});
      } catch { /* Audio is optional. */ }
    };
    document.addEventListener("pointerdown", unlock, true);
    document.addEventListener("keydown", unlock, true);
    return () => {
      document.removeEventListener("pointerdown", unlock, true);
      document.removeEventListener("keydown", unlock, true);
      void audio.current?.close().catch(() => {});
      audio.current = null;
    };
  }, [enabled]);

  return (game: Game) => {
    const ctx = audio.current;
    if (!enabled || !ctx || ctx.state !== "running") return;
    const move = game.moves.at(-1);
    if (game.outcome) {
      knock(ctx, 410, 0, 0.055);
      knock(ctx, 270, 0.14, 0.05);
    } else if (!move) {
      knock(ctx, 320, 0, 0.04);
      knock(ctx, 470, 0.09, 0.04);
    } else {
      if (move.captured) knock(ctx, 210, 0, 0.08);
      knock(ctx, 375, move.captured ? 0.045 : 0, 0.055);
      if (move.isKingsideCastle() || move.isQueensideCastle()) knock(ctx, 300, 0.09, 0.055);
      if (move.promotion) knock(ctx, 525, 0.1, 0.04);
      if (game.chess.isCheck()) knock(ctx, 630, 0.17, 0.045);
    }
  };
}
