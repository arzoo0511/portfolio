// A plucked string, made from a burst of noise that is smoothed a little on every
// pass round the string (Karplus-Strong). Tuned to the Japanese "in" scale on D.

let ctx: AudioContext | null = null;
let out: AudioNode | null = null;
const strings = new Map<number, AudioBuffer>();

const D4 = 293.66;
// D, E flat, G, A, B flat, then D and E flat again: one string per weekday
export const SCALE = [0, 1, 5, 7, 8, 12, 13].map((n) => D4 * Math.pow(2, n / 12));

export async function wakeKoto() {
  if (!ctx) {
    ctx = new AudioContext();
    const room = ctx.createConvolver();
    const len = ctx.sampleRate * 2.2;
    const wet = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = wet.getChannelData(c);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2) * 0.5;
    }
    room.buffer = wet;
    const mix = ctx.createGain();
    const send = ctx.createGain();
    send.gain.value = 0.22;
    mix.gain.value = 0.7;
    mix.connect(ctx.destination);
    mix.connect(send).connect(room).connect(ctx.destination);
    out = mix;
  }
  await ctx.resume();
}

function string(freq: number) {
  const have = strings.get(freq);
  if (have) return have;
  const sr = ctx!.sampleRate;
  const n = Math.round(sr / freq);
  const buf = ctx!.createBuffer(1, sr * 2.4, sr);
  const d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  for (let k = 0; k < 2; k++) for (let i = 1; i < n; i++) d[i] = (d[i] + d[i - 1]) / 2;
  for (let i = n + 1; i < d.length; i++) d[i] = 0.4985 * (d[i - n] + d[i - n - 1]);
  const tail = sr * 0.3;
  for (let i = 0; i < tail; i++) d[d.length - 1 - i] *= i / tail;
  strings.set(freq, buf);
  return buf;
}

export function pluck(freq: number, loud: number) {
  if (!ctx || !out) return;
  const src = ctx.createBufferSource();
  src.buffer = string(freq);
  const g = ctx.createGain();
  g.gain.value = loud;
  src.connect(g).connect(out);
  src.start();
}
