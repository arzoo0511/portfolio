"use client";

// Dino's mouth and ears. The mouth plays recordings of Piper, the speech engine the
// real Dino uses, and reports how loud it is so the eyes can move with the words.
// The ears are the browser's own speech recognition.

/** Live loudness of Dino's voice, 0..1. Read it every frame. */
export const mouth = { level: 0, talking: false };

let ctx: AudioContext | null = null;
let meter: AnalyserNode | null = null;
let samples: Float32Array<ArrayBuffer>;
let now: AudioBufferSourceNode | null = null;
let turn = 0;
const clips = new Map<string, Promise<AudioBuffer>>();

/** Browsers only allow sound after a click, so call this from one. */
export function wakeAudio() {
  if (!ctx) {
    ctx = new AudioContext();
    meter = ctx.createAnalyser();
    meter.fftSize = 512;
    samples = new Float32Array(meter.fftSize);
    meter.connect(ctx.destination);
  }
  if (ctx.state !== "running") void ctx.resume();
  return ctx;
}

function clip(id: string) {
  const c = wakeAudio();
  let b = clips.get(id);
  if (!b) {
    b = fetch(`/dino/${id}.mp3`)
      .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(`no recording for ${id}`))))
      .then((d) => c.decodeAudioData(d));
    b.catch(() => clips.delete(id));
    clips.set(id, b);
  }
  return b;
}

export function hush() {
  turn++;
  try {
    now?.stop();
  } catch {}
  now = null;
  mouth.talking = false;
  mouth.level = 0;
}

/** Plays one line. Resolves when it has been said, or straight away if sound is unavailable. */
export async function speak(id: string) {
  hush();
  const mine = turn;
  try {
    const buffer = await clip(id);
    if (mine !== turn || !ctx || !meter) return;
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.connect(meter);
    now = src;
    mouth.talking = true;
    const listen = () => {
      if (mine !== turn || !meter) return;
      meter.getFloatTimeDomainData(samples);
      let sum = 0;
      for (const v of samples) sum += v * v;
      const loud = Math.min(1, Math.sqrt(sum / samples.length) * 4.2);
      mouth.level += (loud - mouth.level) * (loud > mouth.level ? 0.6 : 0.25);
      requestAnimationFrame(listen);
    };
    requestAnimationFrame(listen);
    await new Promise<void>((done) => {
      src.onended = () => done();
      src.start();
      setTimeout(done, buffer.duration * 1000 + 400); // a suspended tab never fires "ended"
    });
  } catch (err) {
    console.warn("Dino has no voice right now.", err);
  }
  if (mine === turn) hush();
}

/** Two short notes: up when it starts listening, down when it stops. */
export function chirp(up: boolean) {
  const c = wakeAudio();
  [0, 0.09].forEach((at, i) => {
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = "sine";
    o.frequency.value = up === (i === 1) ? 880 : 590;
    g.gain.setValueAtTime(0, c.currentTime + at);
    g.gain.linearRampToValueAtTime(0.09, c.currentTime + at + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + at + 0.13);
    o.connect(g).connect(c.destination);
    o.start(c.currentTime + at);
    o.stop(c.currentTime + at + 0.15);
  });
}

/* -------------------------------------------------------------------- ears */

type Result = { isFinal: boolean; 0: { transcript: string } };
type Recognition = {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  processLocally?: boolean;
  onresult: ((e: { results: ArrayLike<Result> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
};
type RecognitionClass = {
  new (): Recognition;
  available?: (o: { langs: string[]; processLocally: boolean }) => Promise<string>;
};
const ears = (): RecognitionClass | undefined => {
  if (typeof window === "undefined") return undefined;
  const w = window as unknown as Record<string, RecognitionClass | undefined>;
  return w.SpeechRecognition ?? w.webkitSpeechRecognition;
};
export const canListen = () => !!ears();

/** Whether this browser can turn speech into text without sending it anywhere. */
let local: Promise<boolean> | null = null;
export function listensLocally() {
  local ??= (async () => {
    try {
      return (await ears()?.available?.({ langs: ["en-US"], processLocally: true })) === "available";
    } catch {
      return false;
    }
  })();
  return local;
}

export type ListenError = "blocked" | "nothing" | "offline";

/** Listens for one sentence. Returns a function that stops early. */
export function listen(on: { partial: (s: string) => void; done: (s: string) => void; fail: (e: ListenError) => void }) {
  const Ears = ears();
  if (!Ears) {
    on.fail("offline");
    return () => {};
  }
  const r = new Ears();
  let text = "";
  let over = false;
  const finish = (fn: () => void) => {
    if (over) return;
    over = true;
    fn();
  };
  r.lang = "en-US";
  r.interimResults = true;
  r.continuous = false;
  r.onresult = (e) => {
    text = Array.from(e.results, (x) => x[0].transcript).join(" ").trim();
    on.partial(text);
    if (e.results[e.results.length - 1].isFinal) {
      finish(() => on.done(text));
      r.stop();
    }
  };
  r.onerror = (e) =>
    finish(() => on.fail(e.error === "not-allowed" || e.error === "service-not-allowed" || e.error === "audio-capture" ? "blocked" : e.error === "network" ? "offline" : "nothing"));
  r.onend = () => finish(() => (text ? on.done(text) : on.fail("nothing")));
  void listensLocally().then((yes) => {
    if (over) return;
    if (yes) r.processLocally = true;
    try {
      r.start();
    } catch {
      finish(() => on.fail("nothing"));
    }
  });
  return () => {
    finish(() => (text ? on.done(text) : on.fail("nothing")));
    try {
      r.abort();
    } catch {}
  };
}
