// All sound is synthesized, so there are no audio files to host.
let ctx, master, engine;
export function startAudio() {
  if (ctx) return ctx.resume();
  ctx = new AudioContext(); master = ctx.createGain(); master.connect(ctx.destination);
  engine = ctx.createOscillator(); engine.type = 'sawtooth';
  const low = ctx.createBiquadFilter(), vol = ctx.createGain();
  low.frequency.value = 180; vol.gain.value = 0.05;
  engine.connect(low).connect(vol).connect(master); engine.start();
}
export const setMuted = (m) => master && (master.gain.value = m ? 0 : 1);
export const setEngine = (speed) => engine && (engine.frequency.value = 35 + speed * 2);
export function chime(step) {
  if (!ctx) return;
  [1, 1.25, 1.5].forEach((ratio, i) => {
    const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + i * 0.09;
    o.type = 'triangle'; o.frequency.value = (330 + step * 20) * ratio;
    g.gain.setValueAtTime(0.12, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.8);
    o.connect(g).connect(master); o.start(t); o.stop(t + 0.8);
  });
}
