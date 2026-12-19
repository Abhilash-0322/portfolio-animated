// Render the three instrumental loops offline with Node and ffmpeg.
// Durations, delay taps and note placements are in quarter-note beats.
import { writeFileSync, unlinkSync } from "node:fs";
import { execFileSync } from "node:child_process";

const rate = 44100;
const { PI, sin, exp, tanh, min } = Math;
const tau = PI * 2;
let seed = 72;
const noise = () => (2 * (seed = (seed * 16807) % 2147483647)) / 2147483647 - 1;
const scores = [
  {
    name: "halo",
    bpm: 96,
    notes: [
      [38, 57, 60, 64, 65],
      [34, 53, 57, 60, 65],
      [41, 53, 57, 60, 67],
      [36, 55, 60, 62, 64],
    ],
    lead: [
      [0, 69],
      [1.5, 72],
      [2, 76],
      [3.75, 74],
      [5.5, 72],
      [7, 65],
      [8, 69],
      [9.5, 67],
      [10, 72],
      [12.5, 67],
      [14, 64],
    ],
  },
  {
    name: "prism",
    bpm: 112,
    notes: [
      [30, 54, 57, 61, 68],
      [38, 54, 57, 61, 64],
      [33, 52, 57, 61, 64],
      [40, 56, 59, 62, 66],
    ],
    lead: [
      [0.5, 73],
      [0.75, 76],
      [1.5, 78],
      [2.75, 76],
      [3, 73],
      [4.5, 69],
      [5.75, 73],
      [6.5, 76],
      [8, 73],
      [9.5, 69],
      [10.25, 68],
      [11, 64],
      [12.5, 68],
      [13.25, 71],
      [14, 74],
      [15.25, 71],
    ],
  },
  {
    name: "rush",
    bpm: 128,
    notes: [
      [33, 52, 57, 60, 64],
      [41, 53, 57, 60, 67],
      [38, 53, 57, 62, 65],
      [40, 52, 56, 59, 64],
    ],
    lead: [
      [0, 69],
      [0.75, 76],
      [1.5, 72],
      [2.5, 71],
      [3.25, 69],
      [4, 65],
      [4.75, 72],
      [5.5, 76],
      [6, 77],
      [7.5, 76],
      [8, 74],
      [8.75, 69],
      [9.5, 65],
      [10.5, 69],
      [11.25, 72],
      [12, 71],
      [12.75, 68],
      [13.5, 64],
      [14, 68],
      [15, 71],
    ],
  },
];
for (const [style, score] of scores.entries()) {
  const unit = (rate * 60) / score.bpm,
    length = Math.round(unit * 64);
  const out = new Float32Array(length * 2);
  const put = (at, duration, pan, amp, render) => {
    const offset = Math.round(at * unit),
      frames = Math.round(duration * unit);
    for (let i = 0; i < frames; i++) {
      const idx = ((i + offset + length) % length) * 2;
      const sample =
        render(i / rate, i / frames) * amp * min(1, (frames - i) / 400, i / 40);
      out[idx] += sample * (1 - pan);
      out[idx + 1] += sample * (1 + pan);
    }
  };
  function instrument(voice, at, key, dur, vol, pan = 0) {
    const pitch = tau * 440 * 2 ** ((key - 69) / 12);
    put(at, dur, pan, vol, (t, u) => {
      const p = pitch * t;
      if (voice === "wash") {
        const vib = 0.085 * sin(31 * t);
        return (
          (sin(p + vib) +
            sin(p * 1.0033 - vib) +
            0.38 * sin(2 * p) +
            0.13 * sin(3 * p + vib)) *
          0.52 *
          sin(PI * u) ** 1.3
        );
      }
      if (voice === "sub")
        return (
          tanh(1.5 * sin(p) + 0.38 * sin(2 * p) + 0.14 * sin(3 * p)) *
          min(1, 25 * t) *
          exp(-1.45 * u)
        );
      const wave =
        sin(p + 1.08 * exp(-9 * t) * sin(p * 2.001)) +
        0.24 * sin(p * 2.002) +
        0.11 * sin(p * 3.005);
      return wave * exp(-4.5 * u) * min(1, t * 115);
    });
  }
  function beat(at, gain) {
    put(
      at,
      0.85,
      0,
      gain,
      (t) =>
        sin(tau * (49 * t + 2.25 * (1 - exp(-48 * t)))) * exp(-12 * t) +
        noise() * 0.12 * exp(-220 * t),
    );
  }
  function tick(at, dur, vol, pan = 0) {
    let prev = 0;
    put(at, dur, pan, vol, (_, u) => {
      const value = noise(),
        diff = value - prev;
      prev = value;
      return diff * exp(-6 * u);
    });
  }
  function clap(at, v) {
    for (const d of [0, 0.022, 0.045])
      tick(at + d, 0.24, v * 0.34, noise() * 0.32);
    let low = 0;
    put(at, 0.62, 0, v, (t) => {
      low = low * 0.58 + 0.42 * noise();
      return (low + 0.26 * sin(1175 * t)) * exp(-21 * t);
    });
  }
  for (let bar = 0; bar < 16; bar++) {
    const b = bar * 4,
      notes = score.notes[bar % 4];
    const rest = bar === 7 || bar === 15;
    for (let i = 1; i < 5; i++) {
      instrument(
        "wash",
        b - 0.44,
        notes[i],
        5.2,
        style === 0 ? 0.098 : 0.063,
        (i - 2.5) * 0.33,
      );
      if (bar > 7 || style === 0)
        instrument("wash", b + 1, notes[i] + 12, 3.3, 0.026, (2.5 - i) * 0.36);
    }
    const pattern = [
      [0, 2.75],
      [0, 1.75, 2.5],
      [0, 1, 2, 3],
    ][style];
    for (const d of pattern) {
      if (rest && d >= 1.5) continue;
      beat(b + d, style === 0 ? 0.4 : 0.57);
      instrument(
        "sub",
        b + d + 0.095,
        notes[0],
        style === 0 ? 1.95 : 0.86,
        0.27,
      );
    }
    if (style !== 0 || bar >= 4)
      for (const k of [1, 3]) if (!rest || k < 2) clap(b + k, 0.24);
    if (style || bar >= 8) {
      for (let i = 1; i < 8; i += 2)
        if (!rest || i < 4)
          tick(b + i * 0.5, 0.24, i === 3 ? 0.087 : 0.058, noise() * 0.4);
      if (bar % 2) tick(b + 1.75, 0.15, 0.047);
    }
    if (style > 0 && !rest) {
      for (const d of style === 1 ? [0.75, 1.5, 3.25] : [0.5, 1.5, 2.5, 3.5]) {
        for (let i = 1; i < 4; i++)
          instrument("bell", b + d, notes[i], 0.6, 0.068, (i - 2) * 0.44);
      }
    }
    if (rest) {
      let soft = 0;
      put(b + 1.25, 2.65, 0, 0.12, (_, u) => {
        soft = soft * 0.89 + 0.11 * noise();
        return soft * u * u;
      });
    }
  }
  for (let rep = 0; rep < 4; rep++) {
    for (const [pos, key] of score.lead) {
      if (rep % 2 && pos >= 14) continue;
      const at = rep * 16 + pos;
      const pitch = rep === 2 && pos < 7 ? key + 12 : key;
      const amp = rep === 1 ? 0.105 : 0.14;
      instrument("bell", at, pitch, style === 0 ? 2.8 : 1.3, amp);
      instrument("bell", at + 0.75, pitch, 1.5, amp * 0.31, 0.6);
      instrument("bell", at + 1.5, pitch, 1.8, amp * 0.17, -0.6);
      if (rep >= 2) instrument("wash", at, pitch - 12, 1.7, 0.036, 0.3);
    }
  }
  // Circular delay lets the last phrase spill seamlessly into bar one.
  const dry = out.slice();
  for (let i = 0; i < 15; i++) {
    const lag = Math.floor(rate * (0.038 + i * 0.031 + noise() * 0.008)) * 2;
    for (let j = 0; j < out.length; j++)
      out[j] +=
        dry[((j + out.length - lag) % out.length) ^ (i % 2)] *
        0.064 *
        exp(-0.15 * i);
  }
  for (let i = 0; i < out.length; i++) out[i] = 0.86 * tanh(out[i] * 1.25);
  const raw = "public/" + score.name + ".f32";
  writeFileSync(raw, Buffer.from(out.buffer));
  execFileSync("ffmpeg", [
    "-loglevel",
    "error",
    "-y",
    "-f",
    "f32le",
    "-ar",
    String(rate),
    "-ac",
    "2",
    "-i",
    raw,
    "-b:a",
    "160k",
    "public/" + score.name + ".mp3",
  ]);
  unlinkSync(raw);
}
