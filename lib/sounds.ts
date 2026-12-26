import type { SoundSet } from "tonette";

/**
 * The sounds that are ours. Everything not listed here is Tonette's own.
 * Pitches are notes of Tonette's scale, so any of these can follow another.
 */

// A real key being struck, from Tonette's "Keys" set. Same key, four notes: type the name and it's a small tune.
const key = (pitch: number) => ({ real: "key tap", material: "plastic", strike: 0.6, tone: 0.7, pitch, click: 1, clickTone: 3300, clickLength: 8, clicks: 2, decay: 80, gap: 80, volume: 0.77 }) as const;

export const sounds = {
  a1: key(420), j: key(471), a2: key(529), y: key(629),
  // The Enter key and the typing are keys too
  copy: { real: "key copy", material: "plastic", strike: 0.6, tone: 0.7, pitch: 1058, click: 1, clickTone: 4740, clickLength: 5, clicks: 2, decay: 20, cutoff: 5000, notes: 2, interval: 0, gap: 40, volume: 0.9 },
  type: { real: "keycap type", material: "plastic", strike: 0.6, tone: 0.7, pitch: 210, click: 1, clickTone: 2170, clickLength: 18, clicks: 2, decay: 40, cutoff: 1300, gap: 80, volume: 0.41 },

  // Each machine sounds like what is inside it
  sloosh: { pitch: 215, bend: -10, bendTime: 110, notes: 3, interval: 12, gap: 80, decay: 120, depth: 0.3, attack: 6, volume: 0.4 }, // juice
  shopos: { pitch: 483, bend: -14, bendTime: 120, attack: 10, decay: 240, metal: 0.4, click: 0.3, clickTone: 3100, clickLength: 120, volume: 0.45 }, // seven lines rushing into one
  spuddish: { wave: "sawtooth", pitch: 107, hold: 160, decay: 320, metal: 0.6, ratio: 1.5, click: 0.4, clickTone: 4200, clickLength: 10, clicks: 3, filter: "lowpass", cutoff: 900, sweep: 1, volume: 0.3 }, // a bulb on potato power
  polygon: { material: "steel", strike: 0.8, pitch: 1289, notes: 5, interval: 0, gap: 40, decay: 80, click: 0.3, clickTone: 5200, clickLength: 4, clicks: 2, vary: 60, volume: 0.35 }, // steel balls
  flipkart: { material: "wood", strike: 0.4, pitch: 215, notes: 3, interval: -5, gap: 120, decay: 120, depth: 0.4, click: 0.5, clickTone: 700, clickLength: 16, volume: 0.6 }, // boxes landing
  scapic: { pitch: 322, bend: -12, bendTime: 280, attack: 40, hold: 80, decay: 480, width: 10, room: 0.15, volume: 0.24 }, // the top half floats up
  cisco: { material: "glass", strike: 0.5, pitch: 542, notes: 5, interval: 5, gap: 80, decay: 240, room: 0.15, volume: 0.35 }, // nine beads on a wave
  sand: { tone: 0, click: 0.5, clickTone: 4200, clickLength: 700, swell: 0.3, volume: 0.35 }, // the hourglass
} satisfies SoundSet;
