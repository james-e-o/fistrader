// Plays a loud two-tone ping with the Web Audio API (no audio file needed).
// Browsers block sound until the user has clicked something on the page,
// so unlockAudio() must be called from a click handler first.

let ctx = null;

export async function unlockAudio() {
  if (typeof window === "undefined") return false;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return false;
  if (!ctx) ctx = new AudioCtx();
  if (ctx.state === "suspended") await ctx.resume();
  return ctx.state === "running";
}

export function playSignalPing() {
  if (!ctx || ctx.state !== "running") return false;

  const now = ctx.currentTime;
  // Two rising notes, played twice, so it is hard to miss.
  const notes = [
    { freq: 880, at: 0 },
    { freq: 1318.5, at: 0.18 },
    { freq: 880, at: 0.7 },
    { freq: 1318.5, at: 0.88 },
  ];

  notes.forEach(({ freq, at }) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const start = now + at;

    osc.type = "triangle";
    osc.frequency.value = freq;

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(0.9, start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.5);

    osc.connect(gain).connect(ctx.destination);
    osc.start(start);
    osc.stop(start + 0.55);
  });

  return true;
}
