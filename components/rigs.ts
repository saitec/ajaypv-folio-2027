import { toys, type MachineName } from "@/lib/machines";

/** What a machine is told each step: where the pointer is in its own units (y goes up), and what the page is doing. */
export type World = { mx: number; my: number; near: boolean; held: boolean; over: boolean; on: boolean; dark: number; jolt: number; calm: boolean; time: number };
export type Put = (layer: string, x?: number, y?: number, o?: { turn?: number; sx?: number; sy?: number; alpha?: number; light?: number }) => void;
export type Pen = { put: Put; mix: (a: string, b: string, k: number, size: number, light: number) => void; under: (level: (x: number) => number, paint: () => void) => void };
export type Rig = {
  /** Moves time on. Says whether anything is still going. */
  step(dt: number, w: World): boolean;
  draw(pen: Pen, w: World): void;
  press(w: World): void;
  /** One number that moves when the machine does. The checks read it. */
  p(): number;
};

const { sin, cos, abs, min, max, hypot, PI, sign, exp } = Math;
const clamp = (v: number, a = 0, b = 1) => min(b, max(a, v));

class Spring {
  v = 0;
  constructor(public x: number, private k: number, private c: number, public to = x) {}
  step(dt: number) { for (let i = 0; i < 4; i++) { this.v += (this.k * (this.to - this.x) - this.c * this.v) * (dt / 4); this.x += this.v * (dt / 4); } return abs(this.v) > 0.004 || abs(this.to - this.x) > 0.002; }
  set(x: number) { this.x = this.to = x; this.v = 0; }
}
/** How bright the lamps are. Low by day, on at night, and they flare when you press. */
class Lamp {
  flare = 0;
  constructor(private day = 0, private night = 0.85, private fade = 1.6) {}
  step(dt: number) { this.flare *= exp(-dt * this.fade * 2); if (this.flare < 0.004) this.flare = 0; return this.flare > 0; }
  level(w: World) { return this.day + (this.night - this.day) * w.dark + this.flare * (0.55 + 0.35 * w.dark); }
}

/** A letter on two steel rods. Press it and it lands on its two springs. */
function key(): Rig {
  const down = new Spring(0, 900, 30), lamp = new Lamp(0, 0.8, 1.1);
  return {
    step(dt, w) { down.to = w.held ? 1 : w.over && !w.calm ? 0.16 : 0; if (w.calm) { down.set(down.to); } const a = down.step(dt), b = lamp.step(dt); return a || b; },
    press() { lamp.flare = 1; },
    draw({ put }, w) {
      const k = clamp(down.x, -0.3, 1.25), y = 5 - 20 * k, foot = -47 + y, len = max(6, foot + 80), light = lamp.level(w);
      put("body", 0, 0, { light: light * 0.5 });
      for (const x of [-44, 44]) put("spring", x, foot - len / 2, { turn: PI / 2, sx: len / 60 });
      put("sign", 0, y, { light: light * 0.7 });
    },
    p: () => down.x,
  };
}

/** The Enter key: the same, lying on its side. */
function enter(): Rig {
  const { at, push } = toys.enter.info, go = new Spring(0, 700, 22), lamp = new Lamp(0, 0.8, 1.1);
  return {
    step(dt, w) { go.to = w.held ? 1 : w.over && !w.calm ? 0.16 : 0; if (w.calm) go.set(go.to); const a = go.step(dt), b = lamp.step(dt); return a || b; },
    press() { lamp.flare = 1; },
    draw({ put }, w) {
      const x = at + 24 * clamp(go.x, -0.3, 1.25), from = x + push, len = max(6, 173 - from), light = lamp.level(w);
      put("body", 0, 0, { light: light * 0.5 });
      for (const y of [-26, 26]) put("spring", from + len / 2, y, { sx: len / 60 });
      put("sign", x, 0, { light: light * 0.7 });
    },
    p: () => go.x,
  };
}

/** The light switch: a lamp on a rail and a spring that pushes back. */
function toggle(): Rig {
  const { at, end } = toys.toggle.info, x = new Spring(at[0], 260, 17); let first = true;
  return {
    step(dt, w) { x.to = w.on ? at[1] : at[0]; if (first || w.calm) { x.set(x.to); first = false; } return x.step(dt); },
    press() {},
    draw({ put }, w) { const a = x.x + 27, len = max(8, end - a); put("body", 0, 0, { light: 0.5 * w.dark }); put("spring", a + len / 2, 0, { sx: len / 100 }); put("knob", x.x, 0, { light: w.dark }); },
    p: () => (x.x - at[0]) / (at[1] - at[0]),
  };
}

/** Sloosh. The letters are full and the eyes are loose. */
function sloosh(): Rig {
  const { pupils, eyes, r } = toys.sloosh.info, N = 56, W = 780, lamp = new Lamp(0, 0.75);
  const h = new Float32Array(N), v = new Float32Array(N), level = new Spring(66, 26, 3.4), lean = new Spring(0, 30, 2.6);
  const eye = eyes.map((e, i) => { const X = (e[0] + e[2]) / 2, Y = (e[1] + e[3]) / 2; return { X, Y, a: (e[2] - e[0]) / 2 - r - 3, b: (e[3] - e[1]) / 2 - r - 4, x: pupils[i][0] - X, y: pupils[i][1] - Y, vx: 0, vy: 0 }; });
  let lx = 0, wait = 0.6;
  const poke = (x: number, f: number, wide = 3) => { const at = ((x + W / 2) / W) * N; for (let i = 0; i < N; i++) v[i] += f * exp(-(((i - at) / wide) ** 2)); };
  return {
    step(dt, w) {
      lamp.step(dt); if (w.calm) return lamp.flare > 0;
      const m = w.near ? clamp(w.mx - lx, -40, 40) : 0; lx = w.mx;
      if (w.over && abs(m) > 1) { poke(w.mx, m * 2.2 * sign(m), 2.4); lean.v += m * 0.012; }
      lean.v += w.jolt * 0.004 * sin(w.time * 3); level.v += clamp(w.jolt, -30, 30) * 1.1; if (abs(w.jolt) > 4) poke(sin(w.time * 9) * 300, w.jolt * 3, 5);
      if ((wait -= dt) < 0) { wait = 2.6 + sin(w.time) * 0.8; if (!w.over) { lean.v += 0.42 * (sin(w.time * 7) > 0 ? 1 : -1); } }
      lean.step(dt); level.step(dt); lean.x = clamp(lean.x, -0.4, 0.4);
      const n = 3, q = dt / n;
      for (let s = 0; s < n; s++) { for (let i = 0; i < N; i++) { const a = h[max(0, i - 1)], b = h[min(N - 1, i + 1)]; v[i] += ((a + b - 2 * h[i]) * 900 - h[i] * 34 - v[i] * 1.5) * q; } for (let i = 0; i < N; i++) h[i] = clamp(h[i] + v[i] * q, -70, 70); }
      for (const e of eye) { // they roll about in there, and they'd rather look at you
        const dx = w.near ? w.mx - e.X : 0, dy = w.near ? w.my - e.Y : -140, d = hypot(dx, dy) || 1, k = min(1, d / 90);
        const tx = (dx / d) * e.a * k, ty = (dy / d) * e.b * k;
        e.vx += ((tx - e.x) * 90 - e.vx * 6.5 + lean.v * 260) * dt; e.vy += ((ty - e.y) * 90 - e.vy * 6.5 + clamp(w.jolt, -30, 30) * 60) * dt; e.x += e.vx * dt; e.y += e.vy * dt;
        const o = hypot(e.x / e.a, e.y / e.b); if (o > 1) { const nx = e.x / e.a ** 2, ny = e.y / e.b ** 2, l = hypot(nx, ny), f = (e.vx * nx + e.vy * ny) / l; e.x /= o; e.y /= o; if (f > 0) { e.vx -= (1.55 * f * nx) / l; e.vy -= (1.55 * f * ny) / l; } }
      }
      return true;
    },
    press(w) { lamp.flare = 1; if (w.calm) return; poke(w.near ? w.mx : 0, -950, 3.2); poke(w.near ? w.mx : 0, 330, 9); level.v += 120; lean.v += (w.mx > 0 ? -1 : 1) * 1.1; for (const e of eye) { e.vy += 620; e.vx += 420 * sin(w.time * 40 + e.X); } },
    draw({ put, under }, w) {
      const light = lamp.level(w), top = (x: number) => { const i = clamp(((x + W / 2) / W) * (N - 1), 0, N - 1.001), a = i | 0; return level.x + lean.x * x * 0.5 + h[a] + (h[a + 1] - h[a]) * (i - a) + 2.2 * sin(x * 0.03 + w.time * 2.1); };
      put("empty", 0, 0, { light: light * 0.8 }); under(top, () => put("full", 0, 0, { light }));
      for (const e of eye) put("pupil", e.X + e.x, e.Y + e.y);
      put("lens");
    },
    p: () => (h[20] + level.x) / 40 + eye[0].y / 20,
  };
}

/** ShopOS. Everything the seven arms send in goes to one place. */
function shopos(): Rig {
  const { cables, arrow } = toys.shopos.info, lamp = new Lamp(0, 0.8), go = new Spring(0, 240, 9), hot = new Lamp(0, 0.7, 1.3);
  type Pulse = { i: number; t: number; v: number }; const pulses: Pulse[] = []; let wait = 0.4, turn = 0;
  const spot = (i: number, t: number) => { const c = cables[i], q = clamp(1 - t) * (c.length - 1.001), a = q | 0, k = q - a; return [c[a][0] + (c[a + 1][0] - c[a][0]) * k, c[a][1] + (c[a + 1][1] - c[a][1]) * k]; };
  return {
    step(dt, w) {
      lamp.step(dt); hot.step(dt); if (w.calm) { pulses.length = 0; return lamp.flare > 0; }
      if ((wait -= dt) < 0) { wait = w.over ? 0.12 : 0.36; pulses.push({ i: (turn = (turn + 3) % 7), t: 0, v: 0.95 }); }
      for (let k = pulses.length; k--;) { const p = pulses[k]; p.t += p.v * dt * (0.5 + p.t); if (p.t >= 1) { pulses.splice(k, 1); go.v += p.v > 1.2 ? 95 : 16; hot.flare = min(1.2, hot.flare + (p.v > 1.2 ? 0.3 : 0.16)); } }
      go.step(dt); return true;
    },
    press(w) { lamp.flare = 1; hot.flare = 1; if (w.calm) return; for (let i = 0; i < 7; i++) for (let k = 0; k < 3; k++) pulses.push({ i, t: -k * 0.12, v: 2.1 }); go.v -= 60; },
    draw({ put }, w) {
      put("body", 0, 0, { light: lamp.level(w) * 0.9 });
      for (const p of pulses) if (p.t > 0) { const [x, y] = spot(p.i, p.t), a = min(1, p.t * 6, (1 - p.t) * 9); put("spark", x, y, { light: a * (0.75 + 0.45 * w.dark) }); }
      const s = 1 - clamp(go.x, -8, 26) * 0.0018; put("arrow", arrow[0], arrow[1] - clamp(go.x, -10, 26), { sx: s, sy: s, light: hot.level(w) });
    },
    p: () => go.x / 8 + (pulses[0]?.t ?? 0),
  };
}

/** Spuddish. Copper, zinc, one potato: enough for a bulb. */
function spuddish(): Rig {
  const { arms } = toys.spuddish.info, left = new Spring(0, 120, 5), right = new Spring(0, 120, 5); let charge = 0, wait = 1.2, wave = 0;
  return {
    step(dt, w) {
      charge = max(0, charge - dt * 0.42); if (w.calm) return charge > 0;
      if ((wait -= dt) < 0) { wait = 4.4; wave = 1.3; } wave = max(0, wave - dt); if (w.over) wave = max(wave, 0.3);
      right.to = wave > 0 ? 0.42 + 0.3 * sin(w.time * 15) : 0; left.to = charge > 0.2 ? 0.42 + 0.3 * sin(w.time * 15 + 1) : 0; right.step(dt); left.step(dt); return true;
    },
    press() { charge = 1.5; left.v += 6; right.v += 6; },
    draw({ put }, w) {
      const buzz = charge > 0 ? 0.88 + 0.12 * sin(w.time * 61) * sin(w.time * 17) : 1, rest = 0.3 + 0.5 * w.dark;
      put("body", 0, 0, { light: (rest + min(1, charge) * 0.75) * buzz }); put("armL", arms[0][0], arms[0][1], { turn: -left.x }); put("armR", arms[1][0], arms[1][1], { turn: right.x });
    },
    p: () => right.x + charge,
  };
}

/** Polygon. Steel balls on a purple road. They roll towards you. */
function polygon(): Rig {
  const { way, r } = toys.polygon.info, at = [0]; for (let i = 1; i < way.length; i++) at.push(at[i - 1] + hypot(way[i][0] - way[i - 1][0], way[i][1] - way[i - 1][1]));
  const L = at[at.length - 1], N = 11, gap = r * 2 + 0.6, s = Array.from({ length: N }, (_, i) => 60 + i * gap), v = new Array(N).fill(0), lamp = new Lamp(0, 0.85);
  const seg = (d: number) => { let i = 1; while (i < at.length - 1 && at[i] < d) i++; return i; };
  const spot = (d: number) => { const i = seg(d), k = (d - at[i - 1]) / (at[i] - at[i - 1]); return [way[i - 1][0] + (way[i][0] - way[i - 1][0]) * k, way[i - 1][1] + (way[i][1] - way[i - 1][1]) * k]; };
  let kick = 1;
  return {
    step(dt, w) {
      lamp.step(dt); if (w.calm) return lamp.flare > 0;
      const a = w.time * 0.55, close = w.near && hypot(w.mx, w.my) < 700, gx = close ? clamp(w.mx / 200, -1, 1) * 620 : cos(a) * 420, gy = close ? clamp(w.my / 200, -1, 1) * 620 : sin(a) * 420, n = 3, q = dt / n;
      for (let z = 0; z < n; z++) {
        for (let i = 0; i < N; i++) { const k = seg(s[i]), l = at[k] - at[k - 1]; v[i] += (((way[k][0] - way[k - 1][0]) * gx + (way[k][1] - way[k - 1][1]) * gy) / l - v[i] * 0.55) * q; s[i] += v[i] * q; }
        for (let i = 0; i < N - 1; i++) { const o = gap - (s[i + 1] - s[i]); if (o > 0) { s[i] -= o / 2; s[i + 1] += o / 2; const d = v[i] - v[i + 1]; if (d > 0) { const c = d * 0.94; v[i] -= c; v[i + 1] += c; } } }
        for (let i = 0; i < N; i++) if (s[i] < r + 5 + i * gap) { s[i] = r + 5 + i * gap; if (v[i] < 0) v[i] *= -0.35; }
        for (let i = N; i--;) { const e = L - r - 5 - (N - 1 - i) * gap; if (s[i] > e) { s[i] = e; if (v[i] > 0) v[i] *= -0.35; } }
      }
      return true;
    },
    press(w) { lamp.flare = 1; if (w.calm) return; kick = s[0] > L - s[N - 1] ? -1 : 1; for (let i = 0; i < N; i++) v[i] += kick * (900 + (kick > 0 ? i : N - i) * 60); },
    draw({ put }, w) { put("body", 0, 0, { light: lamp.level(w) }); for (const d of s) { const [x, y] = spot(d); put("ball", x, y); } },
    p: () => s[0] / 40,
  };
}

/** Flipkart. A full bag. Things in it move when it moves. */
function flipkart(): Rig {
  const { inside: [X0, Y0, X1, Y1], boxes } = toys.flipkart.info, lamp = new Lamp(0, 0.7), hop = new Spring(0, 210, 9);
  const b = boxes.map(([w, h], i) => ({ w, h, r: (w + h) / 4 * 0.98, x: X0 + 60 + ((i * 97) % (X1 - X0 - 120)), y: Y0 + 80 + i * 62, vx: 0, vy: 0, a: (i - 1.5) * 0.2, va: 0 }));
  let wait = 3;
  const toss = (f: number, t: number) => b.forEach((o, i) => { o.vy += f * (0.75 + 0.5 * abs(sin(i * 5 + t * 3))); o.vx += f * 0.55 * sin(i * 7 + t * 11); o.va += 5 * sin(i * 3 + t * 5); });
  return {
    step(dt, w) {
      lamp.step(dt); if (w.calm) { return lamp.flare > 0; }
      if ((wait -= dt) < 0) { wait = 4; if (!w.over) { toss(330, w.time); hop.v += 40; } }
      const n = 4, q = dt / n; hop.step(dt);
      for (let z = 0; z < n; z++) {
        for (const o of b) { o.vy += (-1500 + clamp(w.jolt, -30, 30) * 110) * q; if (w.over) o.vx += clamp((w.mx - o.x) * 1.4, -260, 260) * q; o.vx *= 1 - 0.7 * q; o.x += o.vx * q; o.y += o.vy * q; o.va += (-o.a * 46 - o.va * 5) * q; o.a += o.va * q; }
        for (let i = 0; i < b.length; i++) for (let j = i + 1; j < b.length; j++) {
          const A = b[i], B = b[j], ox = (A.w + B.w) / 2 - abs(B.x - A.x), oy = (A.h + B.h) / 2 - abs(B.y - A.y); if (ox <= 0 || oy <= 0) continue;
          if (ox < oy) { const d = sign(B.x - A.x) || 1; A.x -= (ox / 2) * d; B.x += (ox / 2) * d; const u = (A.vx - B.vx) * d; if (u > 0) { A.vx -= u * 0.65 * d; B.vx += u * 0.65 * d; } }
          else { const d = sign(B.y - A.y) || 1; A.y -= (oy / 2) * d; B.y += (oy / 2) * d; const u = (A.vy - B.vy) * d; if (u > 0) { A.vy -= u * 0.6 * d; B.vy += u * 0.6 * d; const f = (A.vx - B.vx) * 0.03; A.vx -= f; B.vx += f; } }
        }
        for (const o of b) { const l = X0 + o.w / 2, r = X1 - o.w / 2, f = Y0 + o.h / 2, t = Y1 - o.h / 2; if (o.x < l) { o.x = l; o.vx = abs(o.vx) * 0.4; } if (o.x > r) { o.x = r; o.vx = -abs(o.vx) * 0.4; } if (o.y < f) { o.y = f; o.vy = o.vy < -90 ? -o.vy * 0.34 : 0; o.vx *= 1 - 5 * q; } if (o.y > t) { o.y = t; o.vy = -abs(o.vy) * 0.3; } }
      }
      return true;
    },
    press(w) { lamp.flare = 1; if (w.calm) return; toss(1020, w.time); hop.v += 260; },
    draw({ put }, w) {
      const y = hop.x, s = 1 + clamp(hop.v / 9000, -0.02, 0.03); put("body", 0, y, { sy: s, light: lamp.level(w) });
      b.forEach((o, i) => put(`box${i}`, o.x, o.y + y, { turn: o.a })); put("f", 0, y);
    },
    p: () => b.reduce((n, o) => n + o.y, 0) / 60,
  };
}

/** Scapic. The coil is on, so the top half floats. */
function scapic(): Rig {
  const { high } = toys.scapic.info, up = new Spring(-26, 46, 3.2, 0), tilt = new Spring(0, 60, 4), lamp = new Lamp(0, 0.75), hum = new Lamp(0.35, 0.8, 0.9);
  return {
    step(dt, w) {
      lamp.step(dt); hum.step(dt); if (w.calm) { up.set(0); return lamp.flare > 0; }
      up.to = 5 * sin(w.time * 1.7) + (w.held ? -20 : 0); tilt.to = w.over ? clamp(-w.mx / 1400, -0.13, 0.13) : 0.03 * sin(w.time * 1.1); up.v += clamp(w.jolt, -30, 30) * 5; up.step(dt); tilt.step(dt); up.x = clamp(up.x, -30, 70); return true;
    },
    press(w) { lamp.flare = 1; hum.flare = 1.3; if (w.calm) return; up.v += 430; tilt.v += (w.mx > high[0] ? 1 : -1) * 1.6; },
    draw({ put }, w) {
      put("low", 0, 0, { light: lamp.level(w) }); put("hum", 0, 0, { light: (hum.level(w) - 0.35 * (1 - w.dark)) * (0.9 + 0.1 * sin(w.time * 47)) }); put("high", high[0], high[1] + up.x, { turn: tilt.x, light: lamp.level(w) });
    },
    p: () => up.x / 12,
  };
}

/** Cisco. Nine beads on a live line. */
function cisco(): Rig {
  const { tubes } = toys.cisco.info, lamp = new Lamp(0, 0.9), b = tubes.map(() => new Spring(0, 190, 11)); let hit = -9;
  return {
    step(dt, w) {
      lamp.step(dt); if (w.calm) { b.forEach((s, i) => s.set(0.5 + 0.3 * sin(i * 2))); return lamp.flare > 0; }
      b.forEach((s, i) => {
        const t = w.time, live = 0.42 + 0.24 * sin(t * (2.1 + (i % 4) * 0.5) + i * 1.7) + 0.2 * sin(t * (5.3 - (i % 3) * 0.7) + i * 2.9), age = t - hit - abs(i - 4) * 0.07, wave = age > 0 && age < 1.6 ? exp(-age * 2) * cos(age * 13) * 0.9 : 0;
        const near = w.over ? exp(-(((w.mx - tubes[i][0]) / 60) ** 2)) * 0.8 : 0; s.to = clamp(live + wave + near); s.step(dt); if (s.x < 0) { s.x = 0; s.v = abs(s.v) * 0.4; } if (s.x > 1) { s.x = 1; s.v = -abs(s.v) * 0.4; }
      }); return true;
    },
    press(w) { lamp.flare = 1; hit = w.time; },
    draw({ put }, w) { put("body", 0, 0, { light: lamp.level(w) }); b.forEach((s, i) => { const [x, y0, y1] = tubes[i]; put("bead", x, y0 + (y1 - y0) * s.x, { light: 0.25 + 0.6 * w.dark }); }); },
    p: () => b[2].x * 2 + b[4].x,
  };
}

export const rigs: Record<MachineName, () => Rig> = { a1: key, j: key, a2: key, y: key, enter, toggle, sloosh, shopos, spuddish, polygon, flipkart, scapic, cisco };
